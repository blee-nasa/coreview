import "./ValidationToast.css";

interface ValidationToastProps {
  intro: string;
  messages: string[];
}

export const ValidationToast = ({ intro, messages }: ValidationToastProps) => (
  <div className="ValidationToast">
    <p>{intro}</p>
    <ul>
      {messages.map((message) => <li key={message}>{message}</li>)}
    </ul>
  </div>
);
