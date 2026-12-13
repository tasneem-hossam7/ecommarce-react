import { getWishlist } from "@/api/services/account.service";
import WishlistContent from "./WishlistContent";

export default async function WishlistPage() {
  const result = await getWishlist();

  return <WishlistContent result={result} />;
}
