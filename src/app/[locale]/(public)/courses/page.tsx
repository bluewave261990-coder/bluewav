import { PageHeader } from '@/components/ui/PageHeader';
import { CourseCatalogClient } from '@/components/courses/CourseCatalogClient';
import { getPublicCourses } from '@/lib/cms/queries';

export default async function CoursesPage() {
  const courses = await getPublicCourses();

  return (
    <>
      <PageHeader
        eyebrow="Music Academy Catalog"
        title="All Courses & DAW Software Programs"
        description="Filter by vocal/instrumental tracks, music production, sound engineering, or DAW software training. Administrators can add unlimited new courses from the database without code changes."
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <CourseCatalogClient courses={courses} />
      </section>
    </>
  );
}
