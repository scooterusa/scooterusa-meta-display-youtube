import {useState} from 'react';
import {
  InputTextView,
  Page,
  ScrollView,
  TextColor,
  TextStyle,
  TextView,
  Toast,
} from '@wearables-ui-toolkit/mrbd';
import {useNavigate} from 'react-router-dom';
import {useStore} from '../store';

export default function KeyPage() {
  const navigate = useNavigate();
  const {apiKey, setApiKey} = useStore();
  const [draft, setDraft] = useState('');

  return (
    <Page headerText="API key" enableSystemBarInset={false}>
      <ScrollView insetForHeader ariaLabel="Enter YouTube API key">
        <div className="content-inset">
          <InputTextView
            text={draft}
            hint="Paste YouTube API key"
            actionLabel="Save key"
            onTextChange={setDraft}
            onSend={submitted => {
              const trimmed = submitted.trim();
              if (!trimmed) return;
              setApiKey(trimmed);
              setDraft('');
              Toast.show('API key saved');
              navigate(-1);
            }}
            inputProps={{'aria-label': 'YouTube API key', autoComplete: 'off'}}
          />
          <TextView as="p" textStyle={TextStyle.BODY2} textColor={TextColor.SECONDARY}>
            {apiKey
              ? 'A key is saved on this device.'
              : 'Tip: open this app with ?key=YOUR_KEY on the end of the address to skip typing.'}
          </TextView>
        </div>
      </ScrollView>
    </Page>
  );
}
