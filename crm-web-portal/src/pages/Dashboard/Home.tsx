import PageMeta from "../../components/common/PageMeta";

export default function Home() {
  return (
    <>
      <PageMeta
        title="CRM Portal | Dashboard"
        description="Welcome to the CRM Portal"
      />
      <div className="p-6 bg-white rounded-2xl shadow-theme-sm dark:bg-gray-800">
        <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-white/90">
          Welcome to the CRM Admin Portal
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Use the sidebar to navigate to Products, Leads, and Applications.
        </p>
      </div>
    </>
  );
}
