import { TopBar } from './components/TopBar/TopBar.jsx';
import { NavBar } from './components/NavBar/NavBar.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { FeaturedProducts } from './components/FeaturedProducts/FeaturedProducts.jsx';
import { LatestProducts } from './components/LatestProducts/LatestProducts.jsx';
import { Services } from './components/Services/Services.jsx';

/** Home page, sections 1–6 (docs/plans/home-page.md). Sections 7–15 come in the next PR. */
function App() {
  return (
    <>
      <TopBar />
      <NavBar />
      <main>
        <Hero />
        <FeaturedProducts />
        <LatestProducts />
        <Services />
      </main>
    </>
  );
}

export default App;
