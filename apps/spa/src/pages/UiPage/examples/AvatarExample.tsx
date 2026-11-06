import { Avatar } from "@components/Avatar";

export const AvatarExample = () => (
  <div className="item">
    <h3>&lt;Avatar /&gt;</h3>
    <div className="row">
      <Avatar name="Ada" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="Katherine   Coleman   Johnson" />
      <Avatar
        name="Alex Morgan"
        imageUrl="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces"
      />
    </div>
  </div>
);