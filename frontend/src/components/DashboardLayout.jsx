function DashboardLayout({ sidebar, header, children }) {

    return (

        <div className="h-screen overflow-hidden bg-slate-950 flex">

            {sidebar}

            <div className="flex-1 flex flex-col min-h-0">

                {header}

                <main className="p-8 overflow-y-auto flex-1">

                    {children}

                </main>

            </div>

        </div>

    );

}

export default DashboardLayout;