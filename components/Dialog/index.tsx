import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import styles from './index.module.scss';

type Props = ComponentPropsWithoutRef<'dialog'> & {
  variant?: 'panel' | 'drawer';
};

// Keep showModal(), close(), form method="dialog" and focus restoration native.
const Dialog = forwardRef<HTMLDialogElement, Props>(function Dialog(
  { variant = 'panel', className = '', ...props },
  ref,
) {
  return <dialog {...props} ref={ref} className={styles[variant] + ' ' + className} />;
});

export default Dialog;
