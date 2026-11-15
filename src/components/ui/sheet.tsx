import * as Dialog from '@radix-ui/react-dialog';
import React from 'react';

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export const SheetPortal: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Dialog.Portal>{children}</Dialog.Portal>
);

export const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof Dialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof Dialog.Overlay>
>(({ className = '', ...props }, ref) => (
  <Dialog.Overlay ref={ref} className={`sheet-overlay ${className}`} {...props} />
));
SheetOverlay.displayName = Dialog.Overlay.displayName;

export const SheetContent = React.forwardRef<
  React.ElementRef<typeof Dialog.Content>,
  React.ComponentPropsWithoutRef<typeof Dialog.Content>
>(({ className = '', ...props }, ref) => (
  <SheetPortal>
    <SheetOverlay />
    <Dialog.Content ref={ref} className={`sheet-content ${className}`} {...props} />
  </SheetPortal>
));
SheetContent.displayName = Dialog.Content.displayName;

export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;
