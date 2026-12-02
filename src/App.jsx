import { Link, Route, Routes } from "react-router-dom";
import { HomePage, } from "./compo/Module1";
import { SearchPage } from "./compo/Module2";
import { DetailPage } from "./compo/Module3";
import { WatchlistPage } from "./compo/Module4";
import {
  FavoritesProvider,
  Header,
  Footer,
  Icon, 
} from "./compo/Shared";

function NotFoundPage() {
  return (
    <main className="page-shell standard-page">
      <div className="empty-state">
        <span className="empty-icon"><Icon name="film" size={24} /></span>
        <h2>This scene isn’t in the script.</h2>
        <p>The page you’re looking for doesn’t exist.</p>
        <Link className="button button-primary" to="/">Go to discover <Icon name="arrow" size={16} /></Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <FavoritesProvider>
      <div className="app">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/movie/:id" element={<DetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Footer />
      </div>
    </FavoritesProvider>
  );
}
