import * as React from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  children: React.ReactNode;
  container?: Element;
}

const getDefaultContainer = () => {
  if (typeof document === 'undefined') {
    return null;
  }

  return document.body;
};

const Portal = ({ children, container }: PortalProps) => {
  const target = container || getDefaultContainer();

  if (!target) {
    return null;
  }

  return createPortal(children, target);
};

export { Portal };
