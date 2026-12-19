import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { routes } from './routes/sections.js';
import { getMenuSections } from '../features/navigation/menu.js';
import { TopMenu } from '../features/navigation/TopMenu.jsx';
import { MainLayout } from '../layouts/MainLayout/MainLayout.jsx';

const sections = getMenuSections(routes);

export function App() {
    const header = <TopMenu sections={sections} />;
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<MainLayout header={header} />}>
                    {Object.entries(routes).map(([id, { path, Page }]) => (
                        <Route
                            key={id}
                            path={path}
                            element={Page ? <Page /> : null}
                        />
                    ))}
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
