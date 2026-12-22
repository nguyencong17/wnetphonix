"use client";
import { ShareIcon } from "@heroicons/react/24/outline";
import { useToast } from "@/components/ui/use-toast";

/** Chia sẻ trang phim: dùng bảng chia sẻ của điện thoại nếu có, không thì sao chép link. */
export function ShareButton({ title, className = "" }) {
  const { toast } = useToast();

  const handleShare = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return; // người dùng tự đóng bảng chia sẻ
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Đã sao chép link phim", description: url, duration: 2500 });
    } catch {
      toast({ title: "Không sao chép được link", description: url, variant: "destructive", duration: 4000 });
    }
  };

  return (
    <button type="button" onClick={handleShare} aria-label="Chia sẻ" title="Chia sẻ" className={className}>
      <ShareIcon className="w-6 h-6" />
    </button>
  );
}
