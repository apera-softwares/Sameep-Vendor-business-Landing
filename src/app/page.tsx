// app/business/page.tsx (example path)
import axios from "axios";
import { BACKEND_API } from "../../api";
import BusinessDetailsPage from "./page/BusinessDetailsPage";

// ✅ Fetch data on server and return metadata
export async function generateMetadata({ searchParams }: any) {
  const categoryId = searchParams.id;

  if (!categoryId) {
    return {
      title: "Business Details",
      description: "Explore business details",
      keywords: "business, services, products",
    };
  }

  try {
    const response = await axios.get(
      `${BACKEND_API}admin/getVendorBusinessPublicPage/${categoryId}`,
      {
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      }
    );

    const data = response.data?.getBusinessById;

    return {
      title: data?.name || "Business Details",
      description: data?.description || "Dynamic business details and services.",
      keywords: data?.keywords?.join(", ") || "business, services, products",
    };
  } catch (error) {
    console.error("SEO fetch failed:", error);
    return {
      title: "Business Details",
      description: "Dynamic business details and services.",
      keywords: "business, services, products",
    };
  }
}

export default function Page() {
  return <BusinessDetailsPage />;
}
