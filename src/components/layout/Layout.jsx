import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div className="flex h-screen overflow-hidden font-sans relative animated-bg">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full md:pl-72 p-4 md:py-8 md:pr-8 pt-20 transition-all duration-300 relative z-10">
        <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
