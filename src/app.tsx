import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import LearnHomePage from '@/pages/LearnHomePage/LearnHomePage';
import TogetherPage from '@/pages/TogetherPage/TogetherPage';
import ProfilePage from '@/pages/ProfilePage/ProfilePage';
import BooksPage from '@/pages/BooksPage/BooksPage';
import BookPage from '@/pages/BookPage/BookPage';
import WordListPage from '@/pages/WordListPage/WordListPage';
import CountListPage from '@/pages/CountListPage/CountListPage';
import LearnPage from '@/pages/LearnPage/LearnPage';
import WordDetailPage from '@/pages/WordDetailPage/WordDetailPage';
import ExternalWordPage from '@/pages/ExternalWordPage/ExternalWordPage';
import SearchPage from '@/pages/SearchPage/SearchPage';
import StatsPage from '@/pages/StatsPage/StatsPage';
import SpellingTestPage from '@/pages/SpellingTestPage/SpellingTestPage';
import ChoiceQuizPage from '@/pages/ChoiceQuizPage/ChoiceQuizPage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';
import AccountPage from '@/pages/AccountPage/AccountPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LearnHomePage />} />
        <Route path="together" element={<TogetherPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="books" element={<BooksPage />} />
        <Route path="book/:bookId" element={<BookPage />} />
        <Route path="book/:bookId/counts" element={<CountListPage />} />
        <Route path="book/:bookId/list/:type" element={<WordListPage />} />
        <Route path="learn/:bookId" element={<LearnPage />} />
        <Route path="word/extra/:word" element={<ExternalWordPage />} />
        <Route path="word/:bookId/:wordId" element={<WordDetailPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="spelling" element={<SpellingTestPage />} />
        <Route path="spelling/:bookId" element={<SpellingTestPage />} />
        <Route path="quiz/:bookId" element={<ChoiceQuizPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
