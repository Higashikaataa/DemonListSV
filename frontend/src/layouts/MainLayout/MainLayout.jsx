import { Outlet } from 'react-router-dom';
import './MainLayout.css';

export function MainLayout({ header }) {
    return (
        <div className="main-layout">
            {header}
            <main>
                <Outlet />
            </main>
        </div>
    );
}
