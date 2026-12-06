import type { EnquiryInput } from "@/src/lib/validation/enquiry";
export type EnquiryRecord = EnquiryInput & {
  id: string;
  status: "new" | "reviewing" | "contacted" | "closed";
  createdAt: Date;
};
export interface EnquiryRepository {
  create(input: EnquiryInput): Promise<EnquiryRecord>;
  findById(id: string): Promise<EnquiryRecord | null>;
  updateStatus(id: string, status: EnquiryRecord["status"]): Promise<void>;
}
