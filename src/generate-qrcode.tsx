import {
  Action,
  ActionPanel,
  Detail,
  showToast,
  Clipboard,
  List,
  Color,
} from "@vicinae/api";
import { useEffect, useMemo, useState } from "react";
import { toBuffer, toSVG } from "@bwip-js/node";

export default function SimpleDetail() {
  const { data, loading, update } = useAsync(async () => {
    const { text } = await Clipboard.read();
	// TODO: error too long
    const buffer = toSVG({
      text,
      bcid: "qrcode",
        // backgroundcolor: "#ffffff",
      // @ts-ignore, they dont put this in type declaration file
      padding: 2,
    });

	const [svgOpen, path, svgClose] = buffer.split("\n")
	const background = `<rect width="1000%" height="1000%" fill="#ffffff" />`
	const b = [svgOpen, background, path, svgClose].join("\n")

    const url = `data:image/svg+xml;base64,${btoa(b)}`;
    console.log(b);

    return {
      text,
      content: `<img src="${url}" style="width:320px; height:320px; background-color: #ffffff;" />`,
    };
  });

  if (!data) {
    return <Detail markdown="loading..." />;
  }

  return (
    <Detail
      markdown={data.content}
      metadata={
        <List.Item.Detail.Metadata>
          <List.Item.Detail.Metadata.Label title="Contents" text={data.text} />
          {/* <List.Item.Detail.Metadata.TagList title="Properties">
		  
            <List.Item.Detail.Metadata.TagList.Item
              color={Color.Red}
              text="Color"
            />
          </List.Item.Detail.Metadata.TagList>
          <List.Item.Detail.Metadata.Separator />
          <List.Item.Detail.Metadata.Link
            title={"Emojipedia"}
            target={`https://emojipedia.org/search/?q=yo`}
            text="Search for emoji"
          /> */}
        </List.Item.Detail.Metadata>
      }
      actions={
        <ActionPanel>
          <Action
            title="Refresh"
            onAction={() => {
              update();
            }}
          />
        </ActionPanel>
      }
    />
  );
}

function useAsync<T>(promise: () => Promise<T>) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<T | null>(null);

  const update = useMemo(() => {
    return async () => {
      // TODO: cancel task, but this will run once anyway
      setData(await promise());
    };
  }, [promise]);

  useEffect(() => {
    update();
  }, []);

  return {
    loading,
    data,
    update,
  };
}
