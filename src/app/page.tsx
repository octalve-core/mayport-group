import { Footer } from "@/src/app/components/footer";
import { Header } from "@/src/app/components/header";
import { HomePage } from "@/src/features/home/page";

export default function Page() {
  return (
    <>
      <Header />
      <HomePage />
      <Footer />
    </>
  );
}
