import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Loader2 } from 'lucide-react';

export function TreasureChestForm() {
  const [imageUrl, setImageUrl] = useState('');
  const [customSoundUrl, setCustomSoundUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const createChestMutation = trpc.treasureChest.create.useMutation({
    onSuccess: () => {
      setImageUrl('');
      setCustomSoundUrl('');
      setImagePreview('');
      alert('Treasure chest created successfully!');
    },
    onError: (error) => {
      alert(`Error creating chest: ${error.message}`);
    },
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        // Create preview
        const reader = new FileReader();
        reader.onload = (event) => {
          setImagePreview(event.target?.result as string);
        };
        reader.readAsDataURL(file);

        // Upload to S3
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        setImageUrl(data.url);
      } catch (error) {
        alert('Failed to upload image');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSoundChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        setCustomSoundUrl(data.url);
      } catch (error) {
        alert('Failed to upload sound');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageUrl) {
      alert('Please upload a treasure chest image');
      return;
    }

    createChestMutation.mutate({
      imageUrl,
      customSoundUrl: customSoundUrl || undefined,
    });
  };

  return (
    <Card className="pixel-border bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-600">
      <CardHeader>
        <CardTitle className="text-yellow-600">Create Treasure Chest</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="chest-image" className="text-yellow-600">
              Chest Image
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="chest-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={isUploading || createChestMutation.isPending}
                className="pixel-border"
              />
              <Upload className="w-4 h-4 text-yellow-600" />
            </div>
            {imagePreview && (
              <div className="mt-2 relative w-full h-32 border-2 border-yellow-600 pixel-border bg-black/50">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Sound Upload (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="chest-sound" className="text-yellow-600">
              Custom Sound (Optional)
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="chest-sound"
                type="file"
                accept="audio/*"
                onChange={handleSoundChange}
                disabled={isUploading || createChestMutation.isPending}
                className="pixel-border"
              />
              <Upload className="w-4 h-4 text-yellow-600" />
            </div>
            {customSoundUrl && (
              <div className="text-sm text-yellow-600">✓ Sound uploaded</div>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isUploading || createChestMutation.isPending || !imageUrl}
            className="w-full pixel-border bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
          >
            {createChestMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Treasure Chest'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
