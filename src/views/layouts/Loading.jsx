import { Audio } from "react-loader-spinner";

export default function Loading() {
  // You can add any UI inside Loading, including a Skeleton.
  return (
    <div className="d-flex flex-column vh-100 justify-content-center align-items-center">
      <Audio
        height="100"
        width="100"
        color="#273AC5"
        ariaLabel="audio-loading"
        wrapperStyle={{}}
        wrapperClass="wrapper-class"
        visible={true}
      />
    </div>
  );
}
