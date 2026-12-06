import { Field, Input, Textarea } from "@/components/ui/Field";
import { Img } from "@/components/ui/Img";
import { DirectImageInput, type DirectDiscardAction, type DirectSignAction } from "./DirectImageInput";
import { mediaConfig } from "@/config/media";
import type { ResultAction } from "@/types/form";
import type { Profile } from "@/types/profile";
import { ChildPanels } from "./panel/ChildPanels";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";

type Props = { action: ResultAction; profile: Profile; sign: DirectSignAction; discard?: DirectDiscardAction };

// Profile only: name, bio and avatar. Looks of the page live in the Customize studio.
export function ProfileForm({ action, profile, sign, discard }: Props) {
  return (
    <PanelForm
      resultAction={action}
      resetKey={fingerprint([profile.display_name, profile.bio, profile.avatar_url])}
      title="Profile"
      saveLabel="Save changes"
    >
      <PanelBlock kind="text">
        <Field label="Username" htmlFor="username" hint="Your page address. It cannot be changed here.">
          <Input id="username" defaultValue={profile.username} readOnly />
        </Field>
        <Field label="Display name" htmlFor="display_name">
          <Input id="display_name" name="display_name" defaultValue={profile.display_name} required maxLength={60} />
        </Field>
        <Field label="Bio" htmlFor="bio">
          <Textarea id="bio" name="bio" defaultValue={profile.bio ?? ""} rows={3} maxLength={240} />
        </Field>
      </PanelBlock>

      <ChildPanels
        label="Add to your profile"
        items={[
          {
            id: "avatar",
            label: "Avatar",
            title: "Avatar",
            icon: "image",
            count: profile.avatar_url ? 1 : 0,
            children: (
              <PanelBlock kind="media">
                {profile.avatar_url && <Img src={profile.avatar_url} className="size-24 rounded-full object-cover" />}
                <Field
                  label="Avatar"
                  htmlFor="avatar"
                  hint={`JPG, PNG or WebP, up to ${mediaConfig.maxMb} MB. Leave empty to keep the current one or use your initial.`}
                >
                  <DirectImageInput
                    id="avatar"
                    name="add_avatar"
                    kind="avatar"
                    crop="avatar"
                    accept={mediaConfig.accept}
                    sign={sign}
                    discard={discard}
                  />
                </Field>
                {profile.avatar_url && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="remove_avatar" className="accent-accent" />
                    Remove the current avatar
                  </label>
                )}
              </PanelBlock>
            ),
          },
        ]}
      />
    </PanelForm>
  );
}