import FeatureFooter from "@/layout/FeatureFooter";
import UserHeader from "@/layout/UserHeader";
import USP from "./NewHome/USP";
import NewHeader from "@/layout/NewHeader";
import CtaBanner from "@/components/Ctabanner";
import MobileNav from "@/layout/MobileNav";
export default function UserPages({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {/* <UserHeader /> */}
      <NewHeader />
      <div className="pt-[70px] pb-[30px] md:pb-0">

        {children}
      </div>
      {/* <USP /> */}
      {/* <ChatbotWidget /> */}
      <MobileNav />
      <CtaBanner /> 
      <FeatureFooter />
    </div>
  )
}
