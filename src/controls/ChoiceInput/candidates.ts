import { useMemo } from 'react';

import { Coding } from 'fhir/r4b';
import fhirpath from 'fhirpath';
import _ from 'lodash';
import {
    AnswerValue,
    FCEQuestionnaireItem,
    ItemContext,
    useQuestionnaireResponseFormContext,
} from 'sdc-qrf';

// The answers the item's candidateExpression offers ahead of its full option list; empty without one.
export function useCandidateAnswers(
    questionItem: FCEQuestionnaireItem,
    context: ItemContext
): AnswerValue[] {
    const { evaluateFhirpath } = useQuestionnaireResponseFormContext();
    const { candidateExpression, linkId } = questionItem;

    return useMemo(() => {
        if (
            candidateExpression?.language !== 'text/fhirpath' ||
            !candidateExpression.expression
        ) {
            return [];
        }
        const evaluate = evaluateFhirpath ?? fhirpath.evaluate;
        try {
            const values = evaluate(
                context.context ?? {},
                candidateExpression.expression,
                context
            ) as unknown[];

            // Same code = same answer, as selection compares them.
            return _.uniqWith(values.flatMap(toCandidateAnswer), (a, b) =>
                a.Coding && b.Coding
                    ? a.Coding.code === b.Coding.code
                    : _.isEqual(a, b)
            );
        } catch (error) {
            console.error(`candidateExpression failed for '${linkId}'`, error);

            return [];
        }
    }, [candidateExpression, context, evaluateFhirpath, linkId]);
}

function toCandidateAnswer(value: unknown): AnswerValue[] {
    if (typeof value === 'string') {
        return [{ string: value }];
    }
    if (
        value &&
        typeof value === 'object' &&
        ('code' in value || 'display' in value) &&
        !('value' in value)
    ) {
        return [{ Coding: value as Coding }];
    }

    return [];
}
