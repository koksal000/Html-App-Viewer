import { HtmlViewer } from '@/components/app/HtmlViewer';

type ViewPageProps = {
  params: {
    id: string;
  };
};

export default function ViewPage({ params }: ViewPageProps) {
  return <HtmlViewer instanceId={params.id} />;
}
