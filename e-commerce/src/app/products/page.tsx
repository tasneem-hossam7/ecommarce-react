import ShopPage from "../shop/page";

export default async function ProductsPage(props: PageProps<"/products">) {
  return ShopPage({
    params: props.params,
    searchParams: props.searchParams,
  });
}
