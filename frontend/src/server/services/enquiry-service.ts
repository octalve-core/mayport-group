import { enquirySchema, type EnquiryInput } from "@/src/lib/validation/enquiry";
import type { EnquiryRepository } from "@/src/server/repositories/enquiry-repository";
export class EnquiryService {
  constructor(private readonly repository: EnquiryRepository) {}
  async submit(input: unknown) {
    const value: EnquiryInput = enquirySchema.parse(input);
    return this.repository.create(value);
  }
}
