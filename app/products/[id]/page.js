import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductDetail from "@/components/ProductDetail";
import { PRODUCTS } from "@/data/products";

export function generateMetadata({ params }) {
  const product = PRODUCTS.find((item) => item.id === params.id);
  if (!product) return { title: "Product not found | ASIF Essentials" };

  return {
    title: `${product.name} | ASIF Essentials`,
    description: product.desc,
  };
}

export default function ProductPage({ params }) {
  const product = PRODUCTS.find((item) => item.id === params.id);
  if (!product) notFound();

  return (
    <>
      <Navbar />
      <main className="product-detail-page">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Home</a><span>›</span><a href="/#products">Products</a><span>›</span><span>{product.name}</span>
          </nav>
          <ProductDetail product={product} />
        </div>
      </main>
      <Footer />
    </>
  );
}
