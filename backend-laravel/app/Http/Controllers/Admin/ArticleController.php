<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    public function index(): JsonResponse
    {
        $articles = Article::query()->with(['category', 'event'])->orderByDesc('id')->get();

        return response()->json([
            'success' => true,
            'data' => ArticleResource::collection($articles)->resolve(),
        ]);
    }

    public function store(StoreArticleRequest $request): JsonResponse
    {
        $data = $request->validated();
        unset($data['cover']);
        $data['slug'] = Article::makeSlug($data['title']);
        $data['status'] = $data['status'] ?? 'draft';
        if ($data['status'] === 'published' && empty($data['published_at'])) {
            $data['published_at'] = now();
        }
        $data['cover_image'] = $this->storeCover($request) ?? ($data['cover_image'] ?? null);

        $article = Article::query()->create($data);
        $article->load(['category', 'event']);

        return response()->json([
            'success' => true,
            'message' => 'Artikel berhasil dibuat.',
            'data' => (new ArticleResource($article))->resolve(),
        ], 201);
    }

    public function show(Article $article): JsonResponse
    {
        $article->load(['category', 'event']);

        return response()->json([
            'success' => true,
            'data' => (new ArticleResource($article))->resolve(),
        ]);
    }

    public function update(UpdateArticleRequest $request, Article $article): JsonResponse
    {
        $data = $request->validated();
        unset($data['cover']);

        if (isset($data['title']) && $data['title'] !== $article->title) {
            $data['slug'] = Article::makeSlug($data['title']);
        }

        if (isset($data['status']) && $data['status'] === 'published' && ! $article->published_at && empty($data['published_at'])) {
            $data['published_at'] = now();
        }

        $newCover = $this->storeCover($request);
        if ($newCover) {
            $this->deleteStoredCover($article->cover_image);
            $data['cover_image'] = $newCover;
        } elseif (array_key_exists('cover_image', $data) && $data['cover_image'] === null) {
            // keep
        } else {
            unset($data['cover_image']);
        }

        $article->update($data);
        $article->load(['category', 'event']);

        return response()->json([
            'success' => true,
            'message' => 'Artikel berhasil diperbarui.',
            'data' => (new ArticleResource($article))->resolve(),
        ]);
    }

    public function destroy(Article $article): JsonResponse
    {
        $this->deleteStoredCover($article->cover_image);
        $article->forceDelete();

        return response()->json([
            'success' => true,
            'message' => 'Artikel berhasil dihapus.',
        ]);
    }

    private function storeCover(Request $request): ?string
    {
        if (! $request->hasFile('cover')) {
            return null;
        }

        $path = $request->file('cover')->store('articles', 'public');

        return rtrim($request->getSchemeAndHttpHost(), '/').'/storage/'.$path;
    }

    private function deleteStoredCover(?string $url): void
    {
        if (! $url) {
            return;
        }

        $marker = '/storage/';
        $position = strpos($url, $marker);

        if ($position === false) {
            return;
        }

        $path = ltrim(substr($url, $position + strlen($marker)), '/');

        \Illuminate\Support\Facades\Storage::disk('public')->delete($path);
    }
}