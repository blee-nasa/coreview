import { Skeleton } from "@components/Skeleton";

export const SkeletonExample = () => (
  <div className="item">
    <h3>&lt;Skeleton /&gt;</h3>
    <div className="column">
      <Skeleton />
      <Skeleton width="40%" />
      <Skeleton width="6rem" shape="pill" />
    </div>
  </div>
);
