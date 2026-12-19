import ListingDetail from "../ListingDetail";

export default function Detail({params}:{params:Promise<{id:string}>}) {
  return <ListingDetail params={params}/>;
}
