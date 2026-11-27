import Header from "@/components/Header";

export default function ShopLayout({ children }) {
  return (
    <>
      <Header />
      <main id="MainContent">{children}</main>
    </>
  );
}
