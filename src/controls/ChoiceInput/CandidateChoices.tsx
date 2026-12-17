import React, { ReactNode, useState } from 'react';

import { AnswerValue, FormAnswerItems } from 'sdc-qrf';

import { useControlConfig } from '../../contexts/control-config';
import { ChoiceOption } from '../InlineChoiceControl/ChoiceOption';
import { isAnswerSelected } from '../InlineChoiceControl/utils';
import { S } from '../styles';

interface CandidateChoicesProps {
    linkId: string;
    candidates: AnswerValue[];
    value: FormAnswerItems[] | undefined;
    repeats?: boolean;
    readOnly: boolean;
    highlighted: boolean;
    getLabel: (value: AnswerValue) => string;
    onMultiChange: (option: FormAnswerItems) => void;
    onChange: (value: FormAnswerItems[]) => void;
    // The full option list, shown while Other is selected; gets the answers that are not candidates.
    renderOtherOptions: (
        value: FormAnswerItems[],
        onChange: (option: FormAnswerItems) => void
    ) => ReactNode;
}

// Candidates as option rows, plus an Other row that opens the full option list.
export function CandidateChoices(props: CandidateChoicesProps) {
    const {
        linkId,
        candidates,
        value = [],
        repeats,
        readOnly,
        highlighted,
        getLabel,
        onMultiChange,
        onChange,
        renderOtherOptions,
    } = props;
    const { otherOptionLabel } = useControlConfig();
    // Other picked with nothing from the full list yet.
    const [otherChosen, setOtherChosen] = useState(false);

    const isCandidate = (answer: FormAnswerItems) =>
        candidates.some((candidate) =>
            isAnswerSelected({ value: candidate }, [answer])
        );
    const otherAnswers = value.filter((answer) => !isCandidate(answer));
    // A single choice set to a candidate from outside (a fill, a reset) is no longer on Other.
    const otherSelected =
        otherAnswers.length > 0 ||
        (otherChosen && (!!repeats || !value.some(isCandidate)));

    const onCandidatePress = (candidate: AnswerValue) => {
        if (!repeats) {
            setOtherChosen(false);
        }
        onMultiChange({ value: candidate });
    };

    const onOtherPress = () => {
        if (!repeats) {
            setOtherChosen(true);
            // Clearing an empty answer would only raise the required error before anything is picked.
            if (value.length) {
                onChange([]);
            }
            return;
        }
        if (otherSelected) {
            setOtherChosen(false);
            onChange(value.filter(isCandidate));
            return;
        }
        setOtherChosen(true);
    };

    const onOtherOptionChange = (option: FormAnswerItems) => {
        if (!repeats && isCandidate(option)) {
            setOtherChosen(false);
        }
        onMultiChange(option);
    };

    return (
        <>
            {candidates.map((candidate, index) => {
                const isSelected = isAnswerSelected(
                    { value: candidate },
                    value
                );

                return (
                    <ChoiceOption
                        key={index}
                        readOnly={readOnly}
                        multiselect={!!repeats}
                        isSelected={isSelected}
                        highlighted={highlighted && isSelected}
                        onSelect={() => onCandidatePress(candidate)}
                        value={candidate}
                        label={getLabel(candidate)}
                        testID={`choice-option-${linkId}-${candidate.Coding?.code ?? candidate.string}`}
                    />
                );
            })}
            <ChoiceOption
                readOnly={readOnly}
                multiselect={!!repeats}
                isSelected={otherSelected}
                highlighted={highlighted && otherAnswers.length > 0}
                onSelect={onOtherPress}
                label={otherOptionLabel}
                testID={`choice-option-${linkId}-other`}
            />
            {otherSelected ? (
                <S.InputWrapper
                    activeOpacity={1}
                    $readOnly={readOnly}
                    $highlighted={highlighted && otherAnswers.length > 0}
                    accessibilityRole="button"
                    accessibilityLabel={otherOptionLabel}
                    accessibilityState={{ disabled: readOnly }}
                >
                    {renderOtherOptions(otherAnswers, onOtherOptionChange)}
                </S.InputWrapper>
            ) : null}
        </>
    );
}
