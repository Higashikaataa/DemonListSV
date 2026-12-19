import { matchPath, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function useMenuSections(sections, onNavigate) {
    const { t } = useTranslation();
    const { pathname } = useLocation();

    return sections.map(({ id, path, shape, items }) => ({
        id,
        path,
        shape,
        label: t(`menu.${id}`),
        selected: Boolean(matchPath({ path, end: !items }, pathname)),
        options: items?.map((item) => ({
            id: item.id,
            as: NavLink,
            label: t(`menu.${item.id}`),
            to: item.path,
            onClick: onNavigate,
        })),
    }));
}
