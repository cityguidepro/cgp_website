import { CgpChoiceInput } from '@/shared/cgp/controls';
const notificationMethods = [
  { id: 'email', title: 'Email' },
  { id: 'sms', title: 'Phone (SMS)' },
  { id: 'push', title: 'Push notification' },
];

export type RadioItem = {
  id: number;
  title: string;
};

type Props = {
  label: string;
  value?: number;
  list: RadioItem[];
  onChange?: (id: RadioItem['id']) => void;
};

const RadioGroup: React.FC<Props> = ({ label, value, list = [], onChange }) => {
  return (
    <div className="flex items-start mt-4">
      <label className="shrink-0 block text-base font-semibold text-gray-900">
        {label}
      </label>
      {/*
      <p className="text-sm text-gray-500">
        How do you prefer to receive notifications?
      </p>
      */}
      <fieldset className="pr-10">
        {/* <legend className="sr-only">Notification method</legend> */}
        <div className="space-y-2 pl-10 sm:flex sm:items-center sm:space-y-0 flex-wrap">
          {list.map((item) => (
            <div key={item.id} className="flex items-center mr-10 mb-2">
              <CgpChoiceInput
                id={`radio-${item.id}`}
                name="notification-method"
                type="radio"
                onChange={() => onChange?.(item.id)}
                defaultChecked={item.id === value}
                className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-600"
              />
              <label
                htmlFor={`radio-${item.id}`}
                className="ml-3 block text-sm font-medium leading-6 text-gray-900"
              >
                {item.title}
              </label>
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
};

export default RadioGroup;
