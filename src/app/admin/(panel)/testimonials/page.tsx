import { db } from "@/lib/db";
import { Card, PageHeader } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/SimpleForms";
import { deleteTestimonial } from "../../actions";

export default async function TestimonialsAdmin() {
  const items = await db.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Testimonials" description="Shown in the “What our customers say” section of the homepage. Publish only genuine feedback from your customers." />
      <div className="space-y-4">
        {items.map((t) => (
          <Card key={t.id}>
            <TestimonialForm t={t} />
            <form action={deleteTestimonial} className="mt-2"><input type="hidden" name="id" value={t.id} /><button className="text-sm text-danger underline">Delete</button></form>
          </Card>
        ))}
        <Card title="Add testimonial"><TestimonialForm /></Card>
      </div>
    </>
  );
}
