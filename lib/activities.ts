import type { ObjectId, Binary } from "mongodb";

export const types = ["Water Sports","Land Sports","Relax Session","Learning Session"];
export const directory = "/activities-pondicherry";
export type Activity = {
  companyName?:string; addressHtml?:string; hoursHtml?:string; imageVersion?:number;
  banner?:Binary; hasBanner?:boolean; mapLocation?:string; aboutHtml?:string;
  title:string; category:string; phone:string; address:string; hours:string;
  links:string[]; about:string; image:Binary; created:Date;
};
export type Review = {
  activity:ObjectId; author:ObjectId; name:string; rating:number; comment:string; created:Date;
};
export type ActivityEdit = Omit<Activity,"image"|"banner"|"created"> & {activityId:string};
