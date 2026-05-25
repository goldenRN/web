export default function LegacyContent({ html }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
