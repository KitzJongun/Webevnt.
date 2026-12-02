<?php

namespace App\Http\Controllers;

use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'region' => ['nullable', 'string', 'max:100'],
            'event' => ['nullable', 'string', 'max:200'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $query = Article::query()->published()->with(['category', 'event']);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%")
                    ->orWhere('region', 'like', "%{$search}%");
            });
        }

        if ($region = $request->input('region')) {
            $query->where('region', 'like', "%{$region}%");
        }

        if ($category = $request->input('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        if ($event = $request->input('event')) {
            $query->whereHas('event', fn ($q) => $q->where('slug', $event));
        }

        $articles = $query->orderByDesc('published_at')->orderByDesc('id')
            ->paginate((int) ($request->input('per_page', 10)))->withQueryString();

        return response()->json([
            'success' => true,
            'data' => ArticleResource::collection($articles->items())->resolve(),
            'meta' => [
                'current_page' => $articles->currentPage(),
                'last_page' => $articles->lastPage(),
                'per_page' => $articles->perPage(),
                'total' => $articles->total(),
            ],
        ]);
    }

    public function show(Article $article): JsonResponse
    {
        if ($article->status !== 'published') {
            abort(404);
        }

        $article->increment('views');
        $article->load(['category', 'event']);

        return response()->json([
            'success' => true,
            'data' => (new ArticleResource($article))->resolve(),
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = \App\Models\Category::query()
            ->withCount('articles')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => \App\Http\Resources\CategoryResource::collection($categories)->resolve(),
        ]);
    }
}