import ListingDetail from "../../activities-pondicherry/ListingDetail";

export default function AccommodationDetail({params}:{params:Promise<{id:string}>}) {
  return <ListingDetail stay params={params}/>;
}
