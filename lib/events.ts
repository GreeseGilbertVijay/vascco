export const categories = ["Entertainment", "Exhibition", "Film Festival", "Photography", "Sports", "Music", "Food & Drink", "Workshop", "Other"];
export const eventsPath = "/events-pondicherry";
export const imagePath = (file:string) => "/api/events/image/" + file;
const pondicherryDate = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Kolkata"});

// Events have a start time but no end time. Keep the seven previous IST dates visible.
export function eventWindow(now = new Date()) {
  const today = pondicherryDate.format(now);
  const oldestPublic = pondicherryDate.format(now.getTime() - 7 * 86400000);
  return { today, oldestPublic };
}
export function eventDate(date:string, time:string) {
  return new Date(date+"T"+time+":00+05:30").toLocaleString("en-IN", {
    weekday:"short", day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"Asia/Kolkata",
  });
}
export type EventInfo = {
  title:string; date:string; time:string; category:string; location:string; address:string;
  about:string; platforms:string; bookmyshow:string; insider:string; phone:string;
  images:string[]; created:Date;
};
