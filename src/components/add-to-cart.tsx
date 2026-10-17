"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AddToCart({
  product,
  size = "default",
  className,
}: {
  product: Product;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const { addItem, setOpen } = useCart();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <Button
      size={size}
      variant="default"
      className={cn("rounded-full", className)}
      onClick={() => {
        setPending(true);
        addItem(product, 1);
        setOpen(true);
        setTimeout(() => setPending(false), 400);
        toast.success("Added to cart", {
          description: product.name,
          action: {
            label: "View cart",
            onClick: () => router.push("/cart"),
          },
        });
      }}
      disabled={pending}
    >
      Add to Cart
    </Button>
  );
}