import { useOutletContext } from 'react-router';

/** Gives any page the showToast(message) function provided by Layout. */
export default function useToast() {
  return useOutletContext();
}
