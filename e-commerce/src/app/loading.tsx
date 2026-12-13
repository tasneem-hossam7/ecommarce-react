import { ClipLoader } from "react-spinners";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex justify-center items-center bg-white">
      <ClipLoader color="#16a34a" size={60} />
    </div>
  );
}
