/** `generateMetadata` for a page with a fixed title and description, each given as `{ tr, en }`. */
export function pageMetadata({ title, description }) {
  return async function generateMetadata({ params }) {
    const { locale } = await params;
    return { title: title[locale], description: description[locale] };
  };
}
