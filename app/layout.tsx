  import type { Metadata } from "next";
  import Header from "./Components/basiccomponents/Header";
  import "./globals.css";
  import { ThemeProvider, FormProvider  ,  OpenBookingProvider ,OpenOverlayProvider , OpenAddClinicProvider , SelectedCommentsProvider , SelectedPostProvider , OpenGalleryProvider , OpenSearchDoctorsProvider , OpenUpdateVisitorProfileProvider , OpenCheckoutProvider , OpenUpdateProfileProvider } from "./Components/assets/contexts"; 
import Footer from "./Components/basiccomponents/Footer";
  import MobMenu from "./Components/basiccomponents/MobMenu";
  // import Checkout from "./Components/checkoutcomponents/Checkout";
import MobSearchIcon from "./Components/basiccomponents/MobSearchIcon";
  import NotificationPopup from "./Components/basiccomponents/NotificationPopup";
import SearchContainer from "./Components/basiccomponents/SearchContainer";
import { GoogleAnalytics } from '@next/third-parties/google';
import AddClinicForm from "./Components/clincsComponents/AddClinicForm";


export const metadata: Metadata = {
  metadataBase: new URL("https://veneraup.com"),
  title: "Veneraup - فينيرا أب | نظام حجز وإدارة العيادات والمواعيد",
  description: "منصة فينيرا أب (Veneraup) المتكاملة لحجز المواعيد وإدارة العيادات والملفات الطبية بسهولة.",
  keywords: ["Veneraup", "فينيرا", "فينيرا أب", "حجز مواعيد", "إدارة عيادات"],
  alternates: {
    canonical: "https://veneraup.com",
  },
  icons: {
    icon: "/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png",
    shortcut: "/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png",
    apple: "/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png",
  },
  openGraph: {
    title: "Veneraup - فينيرا أب | نظام حجز وإدارة العيادات",
    description: "منصة فينيرا أب المتكاملة للأطباء والمراكز لحجز المواعيد وإدارة العيادات.",
    url: "https://veneraup.com",
    siteName: "Veneraup - فينيرا أب",
    locale: "ar_EG",
    type: "website",
    images: [
      {
        url: "/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png",
        width: 1200,
        height: 630,
        alt: "Veneraup - فينيرا أب",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Veneraup - فينيرا أب",
    description: "منصة فينيرا أب المتكاملة للأطباء والمراكز لحجز المواعيد وإدارة العيادات.",
    images: ["/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png"],
  },
};

  export default function RootLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    return (
      <html lang="en" >
        <body className="min-h-full flex flex-col">
          <ThemeProvider>
            <OpenOverlayProvider>
              <FormProvider>
              <SelectedCommentsProvider>
                <OpenCheckoutProvider>
                  <OpenUpdateProfileProvider>
                    <OpenSearchDoctorsProvider>
                      <OpenUpdateVisitorProfileProvider>
                        <OpenGalleryProvider>
                          <SelectedPostProvider>
                            <OpenAddClinicProvider>
                                <OpenBookingProvider>
                                  {children}
                                  <SearchContainer />
                                  <MobSearchIcon/>
                                  <MobMenu />
                                  <NotificationPopup/>
                                  <AddClinicForm/>
                                </OpenBookingProvider>
                            </OpenAddClinicProvider>
                          </SelectedPostProvider>
                        </OpenGalleryProvider>
                      </OpenUpdateVisitorProfileProvider>
                    </OpenSearchDoctorsProvider>
                  </OpenUpdateProfileProvider>
                </OpenCheckoutProvider>
              </SelectedCommentsProvider>
            </FormProvider>
            </OpenOverlayProvider>
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId="G-XYZ" />
      </html>
    );
  }
  