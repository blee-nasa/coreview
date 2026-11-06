import { UserCard } from "@components/UserCard";

export const UserCardExample = () => (
  <div className="item">
    <h3>&lt;UserCard /&gt;</h3>
    <div className="column">
      <UserCard />
      <UserCard loading />
      <UserCard name="Ada" level="administrator" />
      <UserCard name="Katherine Coleman Johnson" level="branchManager" />
      <UserCard name="Dorothy Vaughan" level="groupLeader" />
      <UserCard name="Mary Jackson" level="user" />
      <UserCard
        name="Alex Morgan"
        level="administrator"
        imageUrl="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces"
      />
    </div>
  </div>
);