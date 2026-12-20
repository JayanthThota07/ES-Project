import { Toaster as Sonner } from "sonner";

const Toaster = (props) => (
  <Sonner
    theme="dark"
    position="bottom-right"
    toastOptions={{
      classNames: {
        toast: "!bg-neutral-900 !border !border-white/10 !text-neutral-100",
      },
    }}
    {...props}
  />
);

export default Toaster;
