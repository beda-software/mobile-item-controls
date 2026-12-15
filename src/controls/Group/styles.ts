import styled from 'styled-components/native';

import { Icon } from '../../components/Icon';

const GROUP_GAP = 16;
// The open card's header and a collapsed line share one geometry, so opening or closing doesn't move the text.
const HEADER_SLOT = 32;
const HEADER_PADDING_Y = 8;

export const S = {
    Container: styled.View<{ $inRow?: boolean }>`
        position: relative;
        gap: ${GROUP_GAP}px;
        ${({ $inRow }) => ($inRow ? 'flex: 1;' : '')}
    `,
    Instance: styled.View`
        gap: ${GROUP_GAP}px;
    `,
    Card: styled.View<{ $open: boolean }>`
        border-radius: ${({ theme }) =>
            theme?.components?.InlineChoice?.Global?.borderRadius ?? 12}px;
        border-width: ${({ $open }) => ($open ? 2 : 1)}px;
        border-color: ${({ theme, $open }) =>
            $open
                ? (theme?.components?.InlineChoice?.selectedBorderColor ??
                  '#3366FF')
                : (theme?.components?.InlineChoice?.Global?.colorBorder ??
                  '#F0F0F0')};
        background-color: ${({ theme }) =>
            theme?.components?.Global?.colorBgContainer ?? 'white'};
        overflow: hidden;
    `,
    CardHeader: styled.View`
        flex-direction: row;
        align-items: center;
        gap: 8px;
        padding: ${HEADER_PADDING_Y}px 12px ${HEADER_PADDING_Y}px 16px;
        border-bottom-width: 1px;
        border-bottom-color: ${({ theme }) =>
            theme?.components?.InlineChoice?.Global?.colorBorder ?? '#F0F0F0'};
    `,
    HeaderPress: styled.TouchableOpacity`
        flex: 1;
        flex-direction: row;
        align-items: center;
        min-height: ${HEADER_SLOT}px;
    `,
    HeaderSpacer: styled.View`
        flex: 1;
    `,
    CardBody: styled.View`
        padding: 16px;
        gap: ${GROUP_GAP}px;
    `,
    HeaderSlot: styled.View`
        width: ${HEADER_SLOT}px;
        height: ${HEADER_SLOT}px;
        align-items: center;
        justify-content: center;
    `,
    HeaderButton: styled.TouchableOpacity`
        width: ${HEADER_SLOT}px;
        height: ${HEADER_SLOT}px;
        align-items: center;
        justify-content: center;
    `,
    HeaderIcon: styled(Icon).attrs(() => ({ fontSize: 24, fontWeight: 300 }))`
        color: ${({ theme }) =>
            theme?.components?.Global?.colorTextDescription ?? '#16191c'};
    `,
    CollapsedPress: styled.TouchableOpacity`
        flex-direction: row;
        align-items: center;
        gap: 8px;
        padding: ${HEADER_PADDING_Y + 1}px 13px ${HEADER_PADDING_Y + 1}px 17px;
        border-radius: ${({ theme }) =>
            theme?.components?.InlineChoice?.Global?.borderRadius ?? 12}px;
        border-width: 1px;
        border-color: ${({ theme }) =>
            theme?.components?.Global?.colorBorder ?? '#00000026'};
        background-color: ${({ theme }) =>
            theme?.components?.Global?.colorBgContainer ?? 'white'};
    `,
    HeaderText: styled.Text<{ $strong?: boolean }>`
        flex: 1;
        font-size: ${({ theme }) =>
            theme?.components?.Global?.fontSize ?? 16}px;
        font-weight: ${({ $strong }) => ($strong ? 600 : 400)};
        color: ${({ theme }) =>
            theme?.components?.Global?.colorText ?? 'black'};
    `,
    AddRow: styled.TouchableOpacity`
        flex-direction: row;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 16px;
        border-radius: ${({ theme }) =>
            theme?.components?.InlineChoice?.Global?.borderRadius ?? 12}px;
        border-width: 1px;
        border-style: dashed;
        border-color: ${({ theme }) =>
            theme?.components?.Global?.colorBorder ?? '#00000026'};
    `,
    AddIcon: styled(Icon).attrs(() => ({ fontSize: 24, fontWeight: 300 }))`
        color: ${({ theme }) =>
            theme?.components?.Global?.colorText ?? 'black'};
    `,
    AddText: styled.Text`
        font-size: ${({ theme }) =>
            theme?.components?.Global?.fontSize ?? 16}px;
        color: ${({ theme }) =>
            theme?.components?.Global?.colorText ?? 'black'};
    `,
};
