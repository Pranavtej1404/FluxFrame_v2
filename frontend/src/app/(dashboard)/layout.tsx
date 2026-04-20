"use client";

import React, { useState } from 'react';
import { Navbar } from "@/src/components/Navbar";
import { SidebarLayout } from "@/src/components/SidebarLayout";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <>
            <Navbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
            <SidebarLayout isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen}>
                {children}
            </SidebarLayout>
        </>
    );
}
