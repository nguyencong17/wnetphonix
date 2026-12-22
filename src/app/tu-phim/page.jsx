import { Suspense } from "react";
import LibraryPageContent from "./LibraryPageContent";

export const metadata = {
  title: "Tủ phim của tôi",
};

export default function LibraryPage() {
  // useSearchParams (đọc ?tab=) cần nằm trong Suspense để build được
  return (
    <Suspense fallback={<div className="container py-10 min-h-[60vh]" />}>
      <LibraryPageContent />
    </Suspense>
  );
}
