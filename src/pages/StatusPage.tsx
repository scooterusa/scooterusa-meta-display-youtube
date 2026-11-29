import {
  Button,
  ButtonRail,
  IndeterminateLoader,
  Page,
  ScrollView,
  TextStyle,
  TextView,
} from '@wearables-ui-toolkit/mrbd';

type StatusAction = {title: string; icon?: string; onClick: () => void};


/** Message-only route (loading, error, empty, missing key) with an optional recovery action. */
export default function StatusPage({
  headerText,
  message,
  loading,
  action,
}: {
  headerText: string;
  message: string;
  loading?: boolean;
  action?: StatusAction;
}) {
  const content = (
    <ScrollView
      insetForHeader
      ariaLabel={message}
      tabIndex={action || loading ? undefined : 0}>
      <div className="content-inset">
        {loading && <IndeterminateLoader />}
        <TextView as="p" textStyle={TextStyle.BODY2}>
          {message}
        </TextView>
      </div>
    </ScrollView>
  );

  return (
    <Page headerText={headerText} enableSystemBarInset={false}>
      {action ? (
        <div className="action-page-shell">
          {content}
          <div className="action-dock">
            <ButtonRail>
              <Button title={action.title} icon={action.icon} onClick={action.onClick} />
            </ButtonRail>
          </div>
        </div>
      ) : (
        content
      )}
    </Page>
  );
}

