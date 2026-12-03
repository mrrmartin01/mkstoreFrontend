import StoreFooter from "@/components/layout/StoreFooter";
import StoreHeader from "@/components/layout/StoreHeader";
import React from "react";

const HomeLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
};

export default HomeLayout;
