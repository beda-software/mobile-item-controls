import React, {
    createContext,
    PropsWithChildren,
    useContext,
    useRef,
} from 'react';

import { GroupItemProps } from '@beda.software/fhir-questionnaire/components/QuestionnaireResponseForm/BaseQuestionnaireResponseForm/GroupComponent';
import { View } from 'react-native';

import { renderText } from '../../components/TextRender';
import { styles } from '../styles';
import { S } from './styles';

/** Shows one instance of the repeating group `linkId` at a time; the others collapse to their `summaries`. */
export interface GroupInstancesValue {
    linkId: string;
    openIndex: number;
    summaries: string[];
    onOpen: (index: number) => void;
    addLabel?: string;
    /** Bumped on each open; the card scrolls while it is ahead of `scrolledSeq`, kept by the provider across remounts. */
    openSeq: number;
    scrolledSeq: number;
    onScrolled: (seq: number) => void;
}

const GroupInstancesContext = createContext<GroupInstancesValue | undefined>(
    undefined
);

/** Scrolls the form so a view's top shows; provided by the screen that owns the scroll. */
export const ScrollIntoViewContext = createContext<
    ((view: View) => void) | undefined
>(undefined);

export function GroupInstancesProvider({
    value,
    children,
}: PropsWithChildren<{ value: GroupInstancesValue }>) {
    return (
        <GroupInstancesContext.Provider value={value}>
            {children}
        </GroupInstancesContext.Provider>
    );
}

export function Group({
    questionItem,
    children,
    addItem,
    removeItem,
}: GroupItemProps) {
    const { item, text, helpText, repeats, linkId } = questionItem;
    const instances = useContext(GroupInstancesContext);
    const oneOpen =
        repeats && instances?.linkId === linkId ? instances : undefined;

    const childrenArray = Array.isArray(children) ? children : [children];
    const isRemovable = repeats && childrenArray.length > 1;
    const openIndex = oneOpen
        ? Math.min(oneOpen.openIndex, childrenArray.length - 1)
        : undefined;

    // An entry that opens shows from its start: its card scrolls into view once laid out.
    const scrollIntoView = useContext(ScrollIntoViewContext);
    const cardRef = useRef<View>(null);
    const onCardLayout = () => {
        if (
            oneOpen &&
            oneOpen.openSeq > oneOpen.scrolledSeq &&
            cardRef.current
        ) {
            oneOpen.onScrolled(oneOpen.openSeq);
            scrollIntoView?.(cardRef.current);
        }
    };

    const add = () => {
        addItem?.();
        oneOpen?.onOpen(childrenArray.length);
    };
    const remove = (index: number) => {
        removeItem?.(index);
        if (oneOpen && openIndex !== undefined) {
            oneOpen.onOpen(
                index < openIndex
                    ? openIndex - 1
                    : Math.min(openIndex, childrenArray.length - 2)
            );
        }
    };

    const removeButton = (index: number) => (
        <S.HeaderButton
            onPress={() => remove(index)}
            accessibilityRole="button"
            accessibilityLabel={oneOpen ? `Remove ${summary(index)}` : 'Remove'}
            testID={`group-remove-${linkId}-${index}`}
            hitSlop={8}
        >
            <S.HeaderIcon name="delete" />
        </S.HeaderButton>
    );
    const summary = (index: number) => oneOpen?.summaries[index] || 'New entry';
    const addLabel = oneOpen?.addLabel ?? 'Add';

    return (
        <S.Container>
            {text || helpText ? (
                <View style={styles.textContainer}>
                    {renderText(text, styles.text)}
                    {renderText(helpText)}
                </View>
            ) : null}

            {item &&
                childrenArray.map((child, index) => {
                    // One entry keeps the plain fields; with more, each is a card.
                    if (!isRemovable) {
                        return <S.Instance key={index}>{child}</S.Instance>;
                    }
                    if (oneOpen && index !== openIndex) {
                        return (
                            <S.CollapsedPress
                                key={index}
                                onPress={() => oneOpen.onOpen(index)}
                                accessibilityRole="button"
                                accessibilityLabel={summary(index)}
                                accessibilityState={{ expanded: false }}
                                testID={`group-entry-${linkId}-${index}`}
                            >
                                <S.HeaderText numberOfLines={1}>
                                    {summary(index)}
                                </S.HeaderText>
                                <S.HeaderSlot>
                                    <S.HeaderIcon name="expand_more" />
                                </S.HeaderSlot>
                            </S.CollapsedPress>
                        );
                    }
                    return (
                        <View
                            key={index}
                            ref={oneOpen ? cardRef : undefined}
                            onLayout={oneOpen ? onCardLayout : undefined}
                            collapsable={false}
                        >
                            <S.Card $open={!!oneOpen}>
                                <S.CardHeader>
                                    {oneOpen ? (
                                        <S.HeaderPress
                                            onPress={() => oneOpen.onOpen(-1)}
                                            accessibilityRole="button"
                                            accessibilityLabel={summary(index)}
                                            accessibilityState={{
                                                expanded: true,
                                            }}
                                            testID={`group-entry-${linkId}-${index}`}
                                        >
                                            <S.HeaderText
                                                $strong
                                                numberOfLines={1}
                                            >
                                                {summary(index)}
                                            </S.HeaderText>
                                        </S.HeaderPress>
                                    ) : (
                                        <S.HeaderSpacer />
                                    )}
                                    {removeButton(index)}
                                    {oneOpen ? (
                                        <S.HeaderButton
                                            onPress={() => oneOpen.onOpen(-1)}
                                            accessible={false}
                                            testID={`group-collapse-${linkId}-${index}`}
                                            hitSlop={8}
                                        >
                                            <S.HeaderIcon name="expand_less" />
                                        </S.HeaderButton>
                                    ) : null}
                                </S.CardHeader>
                                <S.CardBody>{child}</S.CardBody>
                            </S.Card>
                        </View>
                    );
                })}

            {repeats && (
                <S.AddRow
                    onPress={add}
                    accessibilityRole="button"
                    accessibilityLabel={addLabel}
                    testID={`group-add-${linkId}`}
                >
                    <S.AddIcon name="add" />
                    <S.AddText>{addLabel}</S.AddText>
                </S.AddRow>
            )}
        </S.Container>
    );
}
