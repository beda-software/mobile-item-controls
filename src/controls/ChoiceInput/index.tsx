import React, { useCallback, useContext, useEffect, useState } from 'react';

import {
    getFieldErrorMessage,
    QuestionItemProps,
    useFieldController,
    ValueSetExpandProvider,
} from '@beda.software/fhir-questionnaire';
import _ from 'lodash';
import {
    AnswerValue,
    FCEQuestionnaireItemChoiceColumn,
    FormAnswerItems,
    toAnswerValue,
} from 'sdc-qrf';
import { getDisplay } from 'src/utils';

import { CandidateChoices } from './CandidateChoices';
import { useCandidateAnswers } from './candidates';
import { Select } from '../../components/Select';
import { useIsFieldHighlighted } from '../../contexts/highlighted-fields';
import { BaseControl } from '../BaseControl';

export function ChoiceInput(props: QuestionItemProps) {
    const { questionItem, parentPath, context } = props;
    const {
        repeats,
        answerOption,
        text,
        linkId,
        answerValueSet,
        choiceColumn,
        entryFormat,
    } = questionItem;
    const fieldName = [...parentPath, linkId];

    const field = useFieldController<FormAnswerItems[]>(
        fieldName,
        questionItem
    );
    const { value, onMultiChange, onChange, fieldState, disabled } = field;
    const error = getFieldErrorMessage(field, fieldState, questionItem.text);
    const highlighted = useIsFieldHighlighted(fieldName);
    const candidates = useCandidateAnswers(questionItem, context);

    const renderOptions = (
        selected: FormAnswerItems[] | undefined,
        onSelect: (option: FormAnswerItems) => void
    ) =>
        answerValueSet ? (
            <ChoiceQuestionValueSet
                answerValueSet={answerValueSet}
                value={selected}
                onChange={onSelect}
                repeats={repeats}
                placeholder={entryFormat}
                choiceColumn={choiceColumn}
                label={text}
            />
        ) : (
            <ChoiceQuestionSelect
                options={(answerOption ?? []).map((option) => ({
                    value: toAnswerValue(option, 'value')!,
                }))}
                value={selected}
                onChange={onSelect}
                repeats={repeats}
                placeholder={entryFormat}
                choiceColumn={choiceColumn}
                label={text}
            />
        );

    if (candidates.length) {
        return (
            <BaseControl {...props} error={error} customLayout={true}>
                <CandidateChoices
                    linkId={questionItem.linkId}
                    candidates={candidates}
                    value={value}
                    repeats={repeats}
                    readOnly={!!disabled}
                    highlighted={highlighted}
                    getLabel={(candidate: AnswerValue) =>
                        String(getDisplay(candidate, choiceColumn) ?? '')
                    }
                    onMultiChange={onMultiChange}
                    onChange={onChange}
                    renderOtherOptions={renderOptions}
                />
            </BaseControl>
        );
    }

    return (
        <BaseControl {...props} error={error}>
            {renderOptions(value, onMultiChange)}
        </BaseControl>
    );
}

interface ChoiceQuestionValueSetProps {
    answerValueSet: string;
    value: FormAnswerItems[] | undefined;
    label?: string;
    onChange: (option: any) => void;
    repeats?: boolean;
    placeholder?: string;
    choiceColumn?: FCEQuestionnaireItemChoiceColumn[];
}

export function ChoiceQuestionValueSet(props: ChoiceQuestionValueSetProps) {
    const {
        answerValueSet,
        value,
        onChange,
        repeats = false,
        placeholder,
        choiceColumn,
        label,
    } = props;
    const expand = useContext(ValueSetExpandProvider);

    const loadOptions = useCallback(
        async (searchText: string) => {
            return expand(answerValueSet, searchText);
        },
        [answerValueSet, expand]
    );

    const debouncedLoadOptions = _.debounce((searchText: string) => {
        loadOptions(searchText).then(setOptions);
    }, 500);

    const [options, setOptions] = useState([]);

    useEffect(() => {
        (async () => {
            const newOptions = await loadOptions('');
            setOptions(newOptions);
        })();
    }, [loadOptions]);

    return (
        <Select<FormAnswerItems>
            value={value}
            options={options}
            onChange={(v) => onChange(v)}
            onSearch={debouncedLoadOptions}
            isMulti={repeats}
            getOptionLabel={(o) =>
                (getDisplay(o.value, choiceColumn) as string) || ''
            }
            placeholder={placeholder}
            label={label}
        />
    );
}

interface ChoiceQuestionSelectProps {
    value: FormAnswerItems[] | undefined;
    label?: string;
    onChange: (...option: any[]) => void;
    options: FormAnswerItems[];
    repeats?: boolean;
    placeholder?: string;
    choiceColumn?: FCEQuestionnaireItemChoiceColumn[];
}

export function ChoiceQuestionSelect(props: ChoiceQuestionSelectProps) {
    const {
        value,
        onChange,
        options,
        repeats = false,
        placeholder = `Select...`,
        choiceColumn,
        label,
    } = props;

    return (
        <Select<FormAnswerItems>
            value={value}
            options={options}
            onChange={(v) => onChange(v)}
            isMulti={repeats}
            getOptionLabel={(o) =>
                (getDisplay(o.value, choiceColumn) as string) || ''
            }
            placeholder={placeholder}
            label={label}
        />
    );
}
